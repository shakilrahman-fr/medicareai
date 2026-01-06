// Healthcare Chatbot Service with Comprehensive State Machine
// Supports 3 demo scenarios: Nurse Booking, Skin Tag Assessment, Insurance Capture

// ============================================================================
// STATE DEFINITIONS
// ============================================================================

const STATES = {
  // Initial state
  SCENARIO_SELECT: 'SCENARIO_SELECT',

  // Nurse Booking Flow
  NURSE_VISIT_TYPE: 'NURSE_VISIT_TYPE',
  NURSE_LAB_ORDER: 'NURSE_LAB_ORDER',
  NURSE_SLOT_SELECT: 'NURSE_SLOT_SELECT',
  NURSE_PATIENT_INFO: 'NURSE_PATIENT_INFO',
  NURSE_CONFIRM: 'NURSE_CONFIRM',

  // Skin Tag Assessment Flow
  SKIN_CONCERN_TYPE: 'SKIN_CONCERN_TYPE',
  SKIN_DURATION: 'SKIN_DURATION',
  SKIN_LOCATION: 'SKIN_LOCATION',
  SKIN_CHANGES: 'SKIN_CHANGES',
  SKIN_DISCOMFORT: 'SKIN_DISCOMFORT',
  SKIN_ASSESSMENT: 'SKIN_ASSESSMENT',
  SKIN_SCHEDULE: 'SKIN_SCHEDULE',
  SKIN_CONFIRM: 'SKIN_CONFIRM',

  // Insurance Capture Flow
  INS_HAS_INSURANCE: 'INS_HAS_INSURANCE',
  INS_PROVIDER: 'INS_PROVIDER',
  INS_PLAN_TYPE: 'INS_PLAN_TYPE',
  INS_MEMBER_INFO: 'INS_MEMBER_INFO',
  INS_POLICYHOLDER: 'INS_POLICYHOLDER',
  INS_SECONDARY: 'INS_SECONDARY',
  INS_CONFIRM: 'INS_CONFIRM'
};

// ============================================================================
// SESSION STORAGE
// ============================================================================

const sessionContexts = new Map();

// ============================================================================
// SCENARIO CONFIGURATIONS
// ============================================================================

const SCENARIOS = {
  NURSE_BOOKING: {
    name: 'In-Home Nurse Visit',
    states: ['NURSE_VISIT_TYPE', 'NURSE_LAB_ORDER', 'NURSE_SLOT_SELECT', 'NURSE_PATIENT_INFO', 'NURSE_CONFIRM'],
    stateLabels: ['Visit Type', 'Lab Orders', 'Schedule', 'Patient Info', 'Confirmation']
  },
  SKIN_ASSESSMENT: {
    name: 'Skin Concern Assessment',
    states: ['SKIN_CONCERN_TYPE', 'SKIN_DURATION', 'SKIN_LOCATION', 'SKIN_CHANGES', 'SKIN_DISCOMFORT', 'SKIN_ASSESSMENT', 'SKIN_SCHEDULE', 'SKIN_CONFIRM'],
    stateLabels: ['Concern', 'Duration', 'Location', 'Changes', 'Discomfort', 'Assessment', 'Schedule', 'Confirmation']
  },
  INSURANCE: {
    name: 'Insurance Information',
    states: ['INS_HAS_INSURANCE', 'INS_PROVIDER', 'INS_PLAN_TYPE', 'INS_MEMBER_INFO', 'INS_POLICYHOLDER', 'INS_SECONDARY', 'INS_CONFIRM'],
    stateLabels: ['Coverage', 'Provider', 'Plan Type', 'Member Info', 'Policyholder', 'Secondary', 'Confirmation']
  }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get or initialize session context
 * @param {string} sessionId - Session identifier
 * @returns {object} Session context
 */
function getSessionContext(sessionId) {
  if (!sessionContexts.has(sessionId)) {
    sessionContexts.set(sessionId, {
      state: STATES.SCENARIO_SELECT,
      scenario: null,
      data: {},
      stateHistory: []
    });
  }
  return sessionContexts.get(sessionId);
}

/**
 * Clear session context
 * @param {string} sessionId - Session identifier
 */
function clearSession(sessionId) {
  sessionContexts.delete(sessionId);
}

/**
 * Generate available appointment slots
 * @returns {array} Array of slot objects
 */
function generateAvailableSlots() {
  const slots = [];
  const now = new Date();

  for (let day = 1; day <= 5; day++) {
    const date = new Date(now);
    date.setDate(date.getDate() + day);

    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const dateStr = date.toISOString().split('T')[0];
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

    // Morning slots
    slots.push(
      { id: `${dateStr}-09:00`, label: `${dayName} at 9:00 AM`, value: `${dateStr}-09:00`, date: dateStr, time: '9:00 AM', dayName },
      { id: `${dateStr}-10:30`, label: `${dayName} at 10:30 AM`, value: `${dateStr}-10:30`, date: dateStr, time: '10:30 AM', dayName },
      { id: `${dateStr}-11:30`, label: `${dayName} at 11:30 AM`, value: `${dateStr}-11:30`, date: dateStr, time: '11:30 AM', dayName }
    );

    // Afternoon slots
    slots.push(
      { id: `${dateStr}-13:00`, label: `${dayName} at 1:00 PM`, value: `${dateStr}-13:00`, date: dateStr, time: '1:00 PM', dayName },
      { id: `${dateStr}-14:30`, label: `${dayName} at 2:30 PM`, value: `${dateStr}-14:30`, date: dateStr, time: '2:30 PM', dayName },
      { id: `${dateStr}-16:00`, label: `${dayName} at 4:00 PM`, value: `${dateStr}-16:00`, date: dateStr, time: '4:00 PM', dayName }
    );
  }

  return slots;
}

/**
 * Calculate progress information
 * @param {string} state - Current state
 * @param {string} scenario - Current scenario
 * @returns {object} Progress information
 */
function calculateProgress(state, scenario) {
  if (!scenario || state === STATES.SCENARIO_SELECT) {
    return null;
  }

  const scenarioConfig = SCENARIOS[scenario];
  if (!scenarioConfig) return null;

  const currentIndex = scenarioConfig.states.indexOf(state);

  return {
    steps: scenarioConfig.stateLabels,
    currentStep: currentIndex >= 0 ? currentIndex : 0,
    scenarioName: scenarioConfig.name
  };
}

// ============================================================================
// STATE HANDLERS
// ============================================================================

/**
 * Handle scenario selection
 */
function handleScenarioSelect(message, context) {
  const lowerMessage = message.toLowerCase();

  // Check for scenario selection
  if (lowerMessage.includes('nurse') || lowerMessage.includes('1') || lowerMessage.includes('home visit')) {
    context.scenario = 'NURSE_BOOKING';
    context.state = STATES.NURSE_VISIT_TYPE;
    return handleNurseVisitType('', context);
  } else if (lowerMessage.includes('skin') || lowerMessage.includes('2') || lowerMessage.includes('dermatology')) {
    context.scenario = 'SKIN_ASSESSMENT';
    context.state = STATES.SKIN_CONCERN_TYPE;
    return handleSkinConcernType('', context);
  } else if (lowerMessage.includes('insurance') || lowerMessage.includes('3') || lowerMessage.includes('coverage')) {
    context.scenario = 'INSURANCE';
    context.state = STATES.INS_HAS_INSURANCE;
    return handleInsHasInsurance('', context);
  }

  // Show initial scenario selection
  return {
    response: "Welcome to our Healthcare Assistant! I can help you with several services today. Please select one of the following:\n\nWhat would you like help with?",
    state: STATES.SCENARIO_SELECT,
    quickReplies: [
      { label: 'Schedule In-Home Nurse Visit', value: 'nurse' },
      { label: 'Skin Concern Assessment', value: 'skin' },
      { label: 'Provide Insurance Information', value: 'insurance' }
    ]
  };
}

// ============================================================================
// NURSE BOOKING FLOW HANDLERS
// ============================================================================

function handleNurseVisitType(message, context) {
  if (message) {
    context.data.visitType = message;

    // Move to next state
    if (message.toLowerCase().includes('blood draw')) {
      context.state = STATES.NURSE_LAB_ORDER;
      return handleNurseLabOrder('', context);
    } else {
      context.state = STATES.NURSE_SLOT_SELECT;
      return handleNurseSlotSelect('', context);
    }
  }

  return {
    response: "Great! Let's schedule an in-home nurse visit for you. What type of service do you need?",
    state: STATES.NURSE_VISIT_TYPE,
    quickReplies: [
      { label: 'Blood Draw', value: 'Blood Draw' },
      { label: 'Vaccination', value: 'Vaccination' },
      { label: 'Vitals Check', value: 'Vitals Check' },
      { label: 'Wound Care', value: 'Wound Care' },
      { label: 'Other', value: 'Other' }
    ],
    progress: calculateProgress(STATES.NURSE_VISIT_TYPE, context.scenario)
  };
}

function handleNurseLabOrder(message, context) {
  if (message) {
    context.data.hasLabOrder = message;
    context.state = STATES.NURSE_SLOT_SELECT;
    return handleNurseSlotSelect('', context);
  }

  return {
    response: "Do you have a lab order from your doctor for the blood draw?",
    state: STATES.NURSE_LAB_ORDER,
    quickReplies: [
      { label: 'Yes, I have the order', value: 'yes' },
      { label: 'No, I need to get one', value: 'no' },
      { label: 'Not sure', value: 'unsure' }
    ],
    progress: calculateProgress(STATES.NURSE_LAB_ORDER, context.scenario)
  };
}

function handleNurseSlotSelect(message, context) {
  if (message) {
    const slots = generateAvailableSlots();
    const selectedSlot = slots.find(slot => slot.value === message);

    if (selectedSlot) {
      context.data.selectedSlot = selectedSlot;
      context.state = STATES.NURSE_PATIENT_INFO;
      return handleNursePatientInfo('', context);
    }
  }

  const slots = generateAvailableSlots();

  return {
    response: "Please select a convenient time for your nurse visit:",
    state: STATES.NURSE_SLOT_SELECT,
    requiresSlots: true,
    availableSlots: slots,
    quickReplies: slots.slice(0, 6).map(slot => ({
      label: slot.label,
      value: slot.value
    })),
    progress: calculateProgress(STATES.NURSE_SLOT_SELECT, context.scenario)
  };
}

function handleNursePatientInfo(message, context) {
  if (message) {
    // Parse the form data
    try {
      const formData = typeof message === 'string' ? JSON.parse(message) : message;
      context.data.patientInfo = formData;
      context.state = STATES.NURSE_CONFIRM;
      return handleNurseConfirm('', context);
    } catch (e) {
      // If not JSON, treat as continuation
      if (context.data.patientInfo) {
        context.state = STATES.NURSE_CONFIRM;
        return handleNurseConfirm('', context);
      }
    }
  }

  return {
    response: "Please provide your contact information so we can confirm your appointment:",
    state: STATES.NURSE_PATIENT_INFO,
    formFields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true, placeholder: 'John Doe' },
      { name: 'phone', label: 'Phone Number', type: 'tel', required: true, placeholder: '(555) 123-4567' },
      { name: 'dateOfBirth', label: 'Date of Birth', type: 'date', required: true },
      { name: 'address', label: 'Home Address', type: 'textarea', required: true, placeholder: 'Street address for nurse visit' }
    ],
    progress: calculateProgress(STATES.NURSE_PATIENT_INFO, context.scenario)
  };
}

function handleNurseConfirm(message, context) {
  const { visitType, hasLabOrder, selectedSlot, patientInfo } = context.data;

  let preparationInstructions = [];

  if (visitType === 'Blood Draw') {
    preparationInstructions = [
      'Fast for 8-12 hours before your appointment if required by your doctor',
      'Stay well hydrated by drinking plenty of water',
      'Have your lab order paperwork ready',
      'Wear a shirt with sleeves that can be easily rolled up'
    ];
  } else if (visitType === 'Vaccination') {
    preparationInstructions = [
      'Bring your vaccination record if available',
      'Inform the nurse of any allergies',
      'Wear a shirt with easy arm access',
      'Plan to stay home for 15 minutes after for observation'
    ];
  } else if (visitType === 'Vitals Check') {
    preparationInstructions = [
      'Avoid caffeine 30 minutes before',
      'Rest for 5 minutes before vitals are taken',
      'Have a list of current medications ready'
    ];
  } else if (visitType === 'Wound Care') {
    preparationInstructions = [
      'Keep the wound clean and dry before the visit',
      'Have any current dressings or supplies available',
      'List any medications you are taking',
      'Note any changes in the wound condition'
    ];
  } else {
    preparationInstructions = [
      'Have your insurance card ready',
      'List any current medications',
      'Prepare any questions for the nurse'
    ];
  }

  const confirmationData = {
    title: 'In-Home Nurse Visit Confirmed',
    details: [
      { label: 'Service', value: visitType },
      { label: 'Date & Time', value: `${selectedSlot.dayName} at ${selectedSlot.time}` },
      { label: 'Patient', value: patientInfo.fullName },
      { label: 'Phone', value: patientInfo.phone },
      { label: 'Address', value: patientInfo.address }
    ],
    preparation: preparationInstructions,
    confirmationNumber: `NV${Date.now().toString().slice(-8)}`
  };

  if (hasLabOrder) {
    confirmationData.details.push({ label: 'Lab Order', value: hasLabOrder === 'yes' ? 'Have order' : hasLabOrder === 'no' ? 'Need order' : 'To confirm' });
  }

  let response = `Perfect! Your in-home nurse visit has been scheduled.\n\n`;
  response += `Confirmation #: ${confirmationData.confirmationNumber}\n`;
  response += `Service: ${visitType}\n`;
  response += `When: ${selectedSlot.dayName} at ${selectedSlot.time}\n`;
  response += `Where: ${patientInfo.address}\n\n`;
  response += `Important Preparation Instructions:\n`;
  preparationInstructions.forEach((instruction, idx) => {
    response += `${idx + 1}. ${instruction}\n`;
  });
  response += `\nYou will receive a confirmation call 24 hours before your appointment. Our nurse will arrive within a 30-minute window of your scheduled time.`;

  return {
    response,
    state: STATES.NURSE_CONFIRM,
    confirmation: confirmationData,
    progress: calculateProgress(STATES.NURSE_CONFIRM, context.scenario)
  };
}

// ============================================================================
// SKIN TAG ASSESSMENT FLOW HANDLERS
// ============================================================================

function handleSkinConcernType(message, context) {
  if (message) {
    context.data.concernType = message;
    context.state = STATES.SKIN_DURATION;
    return handleSkinDuration('', context);
  }

  return {
    response: "I'll help you with a skin concern assessment. What type of concern are you experiencing?",
    state: STATES.SKIN_CONCERN_TYPE,
    quickReplies: [
      { label: 'Skin Growth/Tag', value: 'Skin growth/tag' },
      { label: 'Rash', value: 'Rash' },
      { label: 'Mole Changes', value: 'Mole changes' },
      { label: 'Other Skin Issue', value: 'Other' }
    ],
    progress: calculateProgress(STATES.SKIN_CONCERN_TYPE, context.scenario)
  };
}

function handleSkinDuration(message, context) {
  if (message) {
    context.data.duration = message;
    context.state = STATES.SKIN_LOCATION;
    return handleSkinLocation('', context);
  }

  return {
    response: "How long have you noticed this skin concern?",
    state: STATES.SKIN_DURATION,
    quickReplies: [
      { label: 'Less than 1 month', value: '<1 month' },
      { label: '1-6 months', value: '1-6 months' },
      { label: 'More than 6 months', value: '>6 months' }
    ],
    progress: calculateProgress(STATES.SKIN_DURATION, context.scenario)
  };
}

function handleSkinLocation(message, context) {
  if (message) {
    context.data.location = message;
    context.state = STATES.SKIN_CHANGES;
    return handleSkinChanges('', context);
  }

  return {
    response: "Where is the skin concern located on your body?",
    state: STATES.SKIN_LOCATION,
    quickReplies: [
      { label: 'Neck', value: 'Neck' },
      { label: 'Underarm', value: 'Underarm' },
      { label: 'Eyelid', value: 'Eyelid' },
      { label: 'Groin', value: 'Groin' },
      { label: 'Other Location', value: 'Other' }
    ],
    progress: calculateProgress(STATES.SKIN_LOCATION, context.scenario)
  };
}

function handleSkinChanges(message, context) {
  if (message) {
    context.data.changes = message;
    context.state = STATES.SKIN_DISCOMFORT;
    return handleSkinDiscomfort('', context);
  }

  return {
    response: "Have you noticed any changes in the appearance of this skin concern?",
    state: STATES.SKIN_CHANGES,
    quickReplies: [
      { label: 'No change', value: 'No change' },
      { label: 'Has grown larger', value: 'Grown' },
      { label: 'Color has changed', value: 'Color changed' },
      { label: 'Both size and color', value: 'Both changed' }
    ],
    progress: calculateProgress(STATES.SKIN_CHANGES, context.scenario)
  };
}

function handleSkinDiscomfort(message, context) {
  if (message) {
    context.data.discomfort = message;
    context.state = STATES.SKIN_ASSESSMENT;
    return handleSkinAssessment('', context);
  }

  return {
    response: "Are you experiencing any discomfort from this skin concern?",
    state: STATES.SKIN_DISCOMFORT,
    quickReplies: [
      { label: 'No discomfort', value: 'None' },
      { label: 'Friction/Irritation', value: 'Friction irritation' },
      { label: 'Painful to touch', value: 'Painful' },
      { label: 'Bleeding', value: 'Bleeding' }
    ],
    progress: calculateProgress(STATES.SKIN_DISCOMFORT, context.scenario)
  };
}

function handleSkinAssessment(message, context) {
  const { concernType, duration, location, changes, discomfort } = context.data;

  // Determine urgency and recommendation
  let urgency = 'routine';
  let recommendation = '';
  let additionalNotes = [];

  // High priority indicators
  if (discomfort === 'Bleeding' || changes === 'Color changed' || changes === 'Both changed') {
    urgency = 'priority';
    recommendation = 'We recommend scheduling an appointment with a dermatologist within the next 1-2 weeks to evaluate this concern.';
    additionalNotes.push('Changes in color or bleeding can indicate conditions that require professional evaluation.');
  } else if (concernType === 'Mole changes' || duration === '>6 months') {
    urgency = 'moderate';
    recommendation = 'We recommend scheduling an appointment within the next 2-4 weeks for a professional skin examination.';
    additionalNotes.push('Monitoring any changes in moles or long-standing skin concerns is important for skin health.');
  } else {
    urgency = 'routine';
    recommendation = 'This appears to be a routine concern. We recommend scheduling an appointment at your convenience for evaluation.';
    additionalNotes.push('Many skin concerns are benign but can be evaluated for cosmetic or comfort reasons.');
  }

  // Add specific notes based on concern type
  if (concernType === 'Skin growth/tag') {
    additionalNotes.push('Skin tags are typically benign and can be removed if causing irritation or for cosmetic reasons.');
  }

  if (discomfort === 'Friction irritation') {
    additionalNotes.push('Friction irritation can often be managed or the growth can be removed to prevent further irritation.');
  }

  context.data.assessment = {
    urgency,
    recommendation,
    additionalNotes
  };

  let response = `Thank you for providing that information. Based on your responses:\n\n`;
  response += `Concern: ${concernType}\n`;
  response += `Location: ${location}\n`;
  response += `Duration: ${duration}\n`;
  response += `Changes: ${changes}\n`;
  response += `Discomfort: ${discomfort}\n\n`;
  response += `Assessment: ${recommendation}\n\n`;

  if (additionalNotes.length > 0) {
    response += `Important Notes:\n`;
    additionalNotes.forEach(note => {
      response += `- ${note}\n`;
    });
    response += '\n';
  }

  response += `Would you like to schedule an appointment with our dermatologist?`;

  context.state = STATES.SKIN_SCHEDULE;

  return {
    response,
    state: STATES.SKIN_SCHEDULE,
    quickReplies: [
      { label: 'Yes, schedule appointment', value: 'yes' },
      { label: 'No, just save assessment', value: 'no' }
    ],
    progress: calculateProgress(STATES.SKIN_ASSESSMENT, context.scenario)
  };
}

function handleSkinSchedule(message, context) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage === 'no') {
    let response = `Your skin concern assessment has been saved to your patient record. Our clinical team will review it.\n\n`;
    response += `If you notice any changes or worsening symptoms, please contact us immediately or schedule an appointment.\n\n`;
    response += `Reference #: SK${Date.now().toString().slice(-8)}`;

    return {
      response,
      state: STATES.SKIN_CONFIRM,
      confirmation: {
        title: 'Assessment Saved',
        details: [
          { label: 'Concern', value: context.data.concernType },
          { label: 'Location', value: context.data.location },
          { label: 'Assessment', value: context.data.assessment.recommendation }
        ],
        confirmationNumber: `SK${Date.now().toString().slice(-8)}`
      },
      progress: calculateProgress(STATES.SKIN_CONFIRM, context.scenario)
    };
  }

  // User wants to schedule
  if (message && message.includes('-')) {
    // Slot selected
    const slots = generateAvailableSlots();
    const selectedSlot = slots.find(slot => slot.value === message);

    if (selectedSlot) {
      context.data.selectedSlot = selectedSlot;
      context.state = STATES.SKIN_CONFIRM;
      return handleSkinConfirm('', context);
    }
  }

  // Show available slots
  const slots = generateAvailableSlots();

  return {
    response: "Great! Let's schedule your dermatology appointment. Please select a convenient time:",
    state: STATES.SKIN_SCHEDULE,
    requiresSlots: true,
    availableSlots: slots,
    quickReplies: slots.slice(0, 6).map(slot => ({
      label: slot.label,
      value: slot.value
    })),
    progress: calculateProgress(STATES.SKIN_SCHEDULE, context.scenario)
  };
}

function handleSkinConfirm(message, context) {
  const { concernType, location, selectedSlot, assessment } = context.data;

  const preparationInstructions = [
    'Avoid applying lotions, makeup, or creams to the affected area on the day of your appointment',
    'Wear comfortable clothing that allows easy access to the area of concern',
    'Bring a list of any medications or supplements you are currently taking',
    'If possible, take photos of the concern area before your appointment to track changes',
    'Prepare a list of questions you may have for the dermatologist'
  ];

  const confirmationNumber = `DRM${Date.now().toString().slice(-8)}`;

  const confirmationData = {
    title: 'Dermatology Appointment Confirmed',
    details: [
      { label: 'Concern', value: concernType },
      { label: 'Location', value: location },
      { label: 'Date & Time', value: `${selectedSlot.dayName} at ${selectedSlot.time}` },
      { label: 'Provider', value: 'Dr. Sarah Chen, Dermatology' },
      { label: 'Office', value: 'Main Medical Building, Suite 305' }
    ],
    preparation: preparationInstructions,
    confirmationNumber
  };

  let response = `Your dermatology appointment has been confirmed!\n\n`;
  response += `Confirmation #: ${confirmationNumber}\n`;
  response += `When: ${selectedSlot.dayName} at ${selectedSlot.time}\n`;
  response += `Provider: Dr. Sarah Chen, Dermatology\n`;
  response += `Office: Main Medical Building, Suite 305\n\n`;
  response += `Preparation for Your Appointment:\n`;
  preparationInstructions.forEach((instruction, idx) => {
    response += `${idx + 1}. ${instruction}\n`;
  });
  response += `\nPlease arrive 15 minutes early to complete check-in. A confirmation email with appointment details and directions has been sent to you.`;

  return {
    response,
    state: STATES.SKIN_CONFIRM,
    confirmation: confirmationData,
    progress: calculateProgress(STATES.SKIN_CONFIRM, context.scenario)
  };
}

// ============================================================================
// INSURANCE CAPTURE FLOW HANDLERS
// ============================================================================

function handleInsHasInsurance(message, context) {
  if (message) {
    context.data.hasInsurance = message;

    if (message.toLowerCase() === 'self-pay') {
      // Skip to confirmation for self-pay
      context.state = STATES.INS_CONFIRM;
      return handleInsConfirm('', context);
    }

    context.state = STATES.INS_PROVIDER;
    return handleInsProvider('', context);
  }

  return {
    response: "Let's gather your insurance information. Do you have health insurance coverage?",
    state: STATES.INS_HAS_INSURANCE,
    quickReplies: [
      { label: 'Yes, I have insurance', value: 'yes' },
      { label: 'Self-pay/No insurance', value: 'self-pay' },
      { label: 'Not sure if accepted', value: 'unsure' }
    ],
    progress: calculateProgress(STATES.INS_HAS_INSURANCE, context.scenario)
  };
}

function handleInsProvider(message, context) {
  if (message) {
    context.data.provider = message;
    context.state = STATES.INS_PLAN_TYPE;
    return handleInsPlanType('', context);
  }

  return {
    response: "Who is your insurance provider?",
    state: STATES.INS_PROVIDER,
    quickReplies: [
      { label: 'Blue Cross Blue Shield', value: 'BCBS' },
      { label: 'Aetna', value: 'Aetna' },
      { label: 'UnitedHealthcare', value: 'UnitedHealthcare' },
      { label: 'Cigna', value: 'Cigna' },
      { label: 'Medicare', value: 'Medicare' },
      { label: 'Medicaid', value: 'Medicaid' },
      { label: 'Other Provider', value: 'Other' }
    ],
    progress: calculateProgress(STATES.INS_PROVIDER, context.scenario)
  };
}

function handleInsPlanType(message, context) {
  if (message) {
    context.data.planType = message;
    context.state = STATES.INS_MEMBER_INFO;
    return handleInsMemberInfo('', context);
  }

  return {
    response: "What type of insurance plan do you have?",
    state: STATES.INS_PLAN_TYPE,
    quickReplies: [
      { label: 'PPO (Preferred Provider)', value: 'PPO' },
      { label: 'HMO (Health Maintenance)', value: 'HMO' },
      { label: 'EPO (Exclusive Provider)', value: 'EPO' },
      { label: 'Not sure', value: 'Not sure' }
    ],
    progress: calculateProgress(STATES.INS_PLAN_TYPE, context.scenario)
  };
}

function handleInsMemberInfo(message, context) {
  if (message) {
    try {
      const formData = typeof message === 'string' ? JSON.parse(message) : message;
      context.data.memberInfo = formData;
      context.state = STATES.INS_POLICYHOLDER;
      return handleInsPolicyholder('', context);
    } catch (e) {
      if (context.data.memberInfo) {
        context.state = STATES.INS_POLICYHOLDER;
        return handleInsPolicyholder('', context);
      }
    }
  }

  return {
    response: "Please provide your insurance member information:",
    state: STATES.INS_MEMBER_INFO,
    formFields: [
      { name: 'memberId', label: 'Member ID', type: 'text', required: true, placeholder: 'As shown on your insurance card' },
      { name: 'groupNumber', label: 'Group Number', type: 'text', required: false, placeholder: 'If applicable' },
      { name: 'policyholderName', label: 'Policyholder Name', type: 'text', required: true, placeholder: 'Name on the policy' },
      { name: 'policyholderDOB', label: 'Policyholder Date of Birth', type: 'date', required: true }
    ],
    progress: calculateProgress(STATES.INS_MEMBER_INFO, context.scenario)
  };
}

function handleInsPolicyholder(message, context) {
  if (message) {
    context.data.relationship = message;
    context.state = STATES.INS_SECONDARY;
    return handleInsSecondary('', context);
  }

  return {
    response: "Are you the primary policyholder, or are you a dependent on this insurance plan?",
    state: STATES.INS_POLICYHOLDER,
    quickReplies: [
      { label: 'I am the policyholder', value: 'self' },
      { label: 'Spouse', value: 'spouse' },
      { label: 'Child/Dependent', value: 'dependent' },
      { label: 'Other', value: 'other' }
    ],
    progress: calculateProgress(STATES.INS_POLICYHOLDER, context.scenario)
  };
}

function handleInsSecondary(message, context) {
  if (message) {
    context.data.hasSecondary = message;
    context.state = STATES.INS_CONFIRM;
    return handleInsConfirm('', context);
  }

  return {
    response: "Do you have secondary insurance coverage?",
    state: STATES.INS_SECONDARY,
    quickReplies: [
      { label: 'Yes, I have secondary insurance', value: 'yes' },
      { label: 'No secondary insurance', value: 'no' }
    ],
    progress: calculateProgress(STATES.INS_SECONDARY, context.scenario)
  };
}

function handleInsConfirm(message, context) {
  const { hasInsurance, provider, planType, memberInfo, relationship, hasSecondary } = context.data;

  const confirmationNumber = `INS${Date.now().toString().slice(-8)}`;

  // Handle self-pay scenario
  if (hasInsurance === 'self-pay') {
    const confirmationData = {
      title: 'Payment Information Recorded',
      details: [
        { label: 'Payment Method', value: 'Self-Pay' },
        { label: 'Status', value: 'Payment required at time of service' }
      ],
      confirmationNumber
    };

    let response = `Your payment preference has been recorded.\n\n`;
    response += `Confirmation #: ${confirmationNumber}\n`;
    response += `Payment Method: Self-Pay\n\n`;
    response += `Important Information:\n`;
    response += `- Payment is required at the time of service\n`;
    response += `- We accept cash, credit cards, and debit cards\n`;
    response += `- You may request an itemized receipt for your records\n`;
    response += `- Ask about our self-pay discount program\n`;
    response += `- Payment plans may be available for larger balances\n\n`;
    response += `Your account has been updated with this information.`;

    return {
      response,
      state: STATES.INS_CONFIRM,
      confirmation: confirmationData,
      progress: calculateProgress(STATES.INS_CONFIRM, context.scenario)
    };
  }

  // Handle insurance scenario
  const details = [
    { label: 'Insurance Provider', value: provider },
    { label: 'Plan Type', value: planType },
    { label: 'Member ID', value: memberInfo.memberId },
    { label: 'Policyholder', value: memberInfo.policyholderName },
    { label: 'Relationship', value: relationship === 'self' ? 'Primary Policyholder' : relationship }
  ];

  if (memberInfo.groupNumber) {
    details.push({ label: 'Group Number', value: memberInfo.groupNumber });
  }

  if (hasSecondary === 'yes') {
    details.push({ label: 'Secondary Insurance', value: 'Yes - Will need additional information' });
  }

  const confirmationData = {
    title: 'Insurance Information Recorded',
    details,
    confirmationNumber,
    verificationStatus: 'Verification Pending'
  };

  let response = `Thank you! Your insurance information has been recorded and will be verified.\n\n`;
  response += `Confirmation #: ${confirmationNumber}\n`;
  response += `Provider: ${provider}\n`;
  response += `Plan Type: ${planType}\n`;
  response += `Member ID: ${memberInfo.memberId}\n`;
  response += `Policyholder: ${memberInfo.policyholderName}\n\n`;
  response += `Next Steps:\n`;
  response += `1. Our billing team will verify your coverage within 24-48 hours\n`;
  response += `2. You will receive a confirmation once verification is complete\n`;
  response += `3. We will contact you if additional information is needed\n`;
  response += `4. Please bring your insurance card to your appointment\n\n`;

  if (hasSecondary === 'yes') {
    response += `Note: You indicated you have secondary insurance. Our team will contact you to collect that information.\n\n`;
  }

  response += `Important: If your insurance information changes before your appointment, please contact our billing office at (555) 123-4567.`;

  return {
    response,
    state: STATES.INS_CONFIRM,
    confirmation: confirmationData,
    progress: calculateProgress(STATES.INS_CONFIRM, context.scenario)
  };
}

// ============================================================================
// MAIN PROCESS MESSAGE FUNCTION
// ============================================================================

/**
 * Process incoming message and return appropriate response
 * @param {string} message - User's message
 * @param {string} sessionId - Session identifier
 * @param {string} scenario - Optional scenario override
 * @returns {object} Response object
 */
function processMessage(message, sessionId, scenario = null) {
  const context = getSessionContext(sessionId);

  // Override scenario if provided
  if (scenario && !context.scenario) {
    context.scenario = scenario;

    if (scenario === 'NURSE_BOOKING') {
      context.state = STATES.NURSE_VISIT_TYPE;
    } else if (scenario === 'SKIN_ASSESSMENT') {
      context.state = STATES.SKIN_CONCERN_TYPE;
    } else if (scenario === 'INSURANCE') {
      context.state = STATES.INS_HAS_INSURANCE;
    }
  }

  // Track state history
  if (context.stateHistory[context.stateHistory.length - 1] !== context.state) {
    context.stateHistory.push(context.state);
  }

  // Route to appropriate handler based on current state
  let result;

  switch (context.state) {
    case STATES.SCENARIO_SELECT:
      result = handleScenarioSelect(message, context);
      break;

    // Nurse Booking Flow
    case STATES.NURSE_VISIT_TYPE:
      result = handleNurseVisitType(message, context);
      break;
    case STATES.NURSE_LAB_ORDER:
      result = handleNurseLabOrder(message, context);
      break;
    case STATES.NURSE_SLOT_SELECT:
      result = handleNurseSlotSelect(message, context);
      break;
    case STATES.NURSE_PATIENT_INFO:
      result = handleNursePatientInfo(message, context);
      break;
    case STATES.NURSE_CONFIRM:
      result = handleNurseConfirm(message, context);
      break;

    // Skin Assessment Flow
    case STATES.SKIN_CONCERN_TYPE:
      result = handleSkinConcernType(message, context);
      break;
    case STATES.SKIN_DURATION:
      result = handleSkinDuration(message, context);
      break;
    case STATES.SKIN_LOCATION:
      result = handleSkinLocation(message, context);
      break;
    case STATES.SKIN_CHANGES:
      result = handleSkinChanges(message, context);
      break;
    case STATES.SKIN_DISCOMFORT:
      result = handleSkinDiscomfort(message, context);
      break;
    case STATES.SKIN_ASSESSMENT:
      result = handleSkinAssessment(message, context);
      break;
    case STATES.SKIN_SCHEDULE:
      result = handleSkinSchedule(message, context);
      break;
    case STATES.SKIN_CONFIRM:
      result = handleSkinConfirm(message, context);
      break;

    // Insurance Flow
    case STATES.INS_HAS_INSURANCE:
      result = handleInsHasInsurance(message, context);
      break;
    case STATES.INS_PROVIDER:
      result = handleInsProvider(message, context);
      break;
    case STATES.INS_PLAN_TYPE:
      result = handleInsPlanType(message, context);
      break;
    case STATES.INS_MEMBER_INFO:
      result = handleInsMemberInfo(message, context);
      break;
    case STATES.INS_POLICYHOLDER:
      result = handleInsPolicyholder(message, context);
      break;
    case STATES.INS_SECONDARY:
      result = handleInsSecondary(message, context);
      break;
    case STATES.INS_CONFIRM:
      result = handleInsConfirm(message, context);
      break;

    default:
      result = handleScenarioSelect('', context);
  }

  // Update context in session
  sessionContexts.set(sessionId, context);

  return result;
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  processMessage,
  getSessionContext,
  clearSession,
  generateAvailableSlots,
  STATES,
  SCENARIOS
};
