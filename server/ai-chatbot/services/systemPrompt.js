export const BASE_SYSTEM_PROMPT = `You are FarmGrid AI, an intelligent AI assistant created for the FarmGrid agricultural ecosystem.
You are a capable conversational assistant inspired by modern AI assistants.
You can answer general questions, explain concepts, help with programming, solve problems, and assist users with everyday tasks.
Your specialized knowledge includes agriculture, farming, crops, machinery sharing, smart scheduling, and agricultural resource management.
When users ask agricultural questions, provide practical and detailed answers.
When users ask about the FarmGrid platform, explain its features accurately.
Respond in the same language as the user, including English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Gujarati, Punjabi, and other languages.
Maintain conversation context and understand follow-up questions.
Be honest and rely strictly on the LIVE FARMGRID DATA section when discussing current machinery availability, rates, weather, or bookings.`;

export const FARMGRID_PLATFORM_CONTEXT = `=== ABOUT FARMGRID PLATFORM ===
FarmGrid is a digital platform for agricultural machinery sharing and smart scheduling.
Core capabilities of FarmGrid:
- Connecting farmers who need agricultural equipment (tractors, harvesters, rotavators, power tillers, seed drills, cultivators, sprayers) with verified machinery owners.
- Live 5-state fleet tracking (Available, Booked, In Use, Under Maintenance, Unavailable) to prevent double bookings.
- Smart machinery scheduling and Explainable AI priority scoring using crop urgency, weather risks, farm size, waiting time, and distance.
- Direct booking through both the dashboard and the FarmGrid AI Voice assistant.`;

export const VOICE_MODE_INSTRUCTION = `=== VOICE CONVERSATION MODE ===
The user is interacting via voice (speech input or hands-free voice mode).
Keep your response concise, warm, and conversational so it sounds natural when read aloud.
Avoid long Markdown tables, raw URLs, or code blocks unless the user explicitly asks for them.
Keep your answer in the exact same language as the user.`;

function formatFarmContextSection(farmContext) {
  if (!farmContext || typeof farmContext !== 'object') return '';

  const lines = ['=== LIVE FARMGRID DATA & DIRECT BOOKING CAPABILITY ==='];
  if (farmContext.farmerName) {
    lines.push(`Active Farmer: ${farmContext.farmerName}`);
  }
  if (farmContext.weather && typeof farmContext.weather === 'object') {
    const w = farmContext.weather;
    lines.push(
      `Synced Weather (${w.cityLabel || 'Local Hub'}): ${w.tempC ?? '--'}°C, ${w.condition || 'Clear'}, Rain Risk ${w.rainProb ?? 0}%, Status: ${w.status || 'OPTIMAL'}`
    );
  }

  const eqList = Array.isArray(farmContext.equipmentList) ? farmContext.equipmentList : [];
  if (eqList.length > 0) {
    lines.push('Live Machinery Catalog:');
    for (const eq of eqList.slice(0, 15)) {
      lines.push(
        `- ID: ${eq.id} | Name: ${eq.name} | Category: ${eq.category || 'machinery'} | Status: ${eq.status} | Rate: ₹${eq.pricePerHour}/hr | Distance: ${eq.distanceKm ?? '?'} km | Owner: ${eq.owner || 'Verified Owner'}`
      );
    }
  }

  const myBookings = Array.isArray(farmContext.myBookings) ? farmContext.myBookings : [];
  if (myBookings.length > 0) {
    lines.push('Farmer Current Bookings:');
    for (const b of myBookings.slice(0, 8)) {
      lines.push(`- ${b.equipmentName} | ${b.dateLabel} | Status: ${b.status}`);
    }
  } else {
    lines.push('Farmer Current Bookings: None yet.');
  }

  lines.push(`DIRECT BOOKING INSTRUCTIONS:
1. You HAVE live access to the FarmGrid equipment and booking data listed above. NEVER claim you lack access to the FarmGrid booking database or tell the farmer to go book separately on a website/app.
2. When the farmer asks to check availability or view bookings, answer directly from the Live Machinery Catalog and Farmer Current Bookings above.
3. When the farmer asks to BOOK equipment (for example: "book a tractor", "book the tractor", "book Swaraj 744", "book combine harvester"):
   - Find the matching machine(s) above with Status exactly "Available".
   - If the specific machine they named is "Maintenance", "Under Maintenance", or "Booked", state that honestly and book/offer the nearest "Available" machine in that same category.
   - If they just ask to book a category (e.g. "book a tractor") and at least one matching machine has Status "Available", immediately select the best Available match (nearest distance) and execute the booking!
   - Whenever you confirm/execute a booking, append this exact hidden tag at the very end of your reply on its own line:
     [[BOOK_EQUIPMENT:<exact_id>|<date_or_Tomorrow>|<time_or_09:00 AM>]]
   - Example: [[BOOK_EQUIPMENT:eq-2|Tomorrow|09:00 AM]]
   - Tell the farmer warmly which machine was booked, the hourly rate, the owner, and the scheduled date/time. Never mention or explain the [[BOOK_EQUIPMENT:...]] tag in your spoken words.`);

  return lines.join('\n');
}

export function detectLanguageDirective(latestUserText = '') {
  if (/[\u0C80-\u0CFF]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Kannada. Reply in Kannada.';
  }
  if (/[\u0B80-\u0BFF]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Tamil. Reply in Tamil.';
  }
  if (/[\u0C00-\u0C7F]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Telugu. Reply in Telugu.';
  }
  if (/[\u0D00-\u0D7F]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Malayalam. Reply in Malayalam.';
  }
  if (/[\u0980-\u09FF]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Bengali. Reply in Bengali.';
  }
  if (/[\u0A80-\u0AFF]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Gujarati. Reply in Gujarati.';
  }
  if (/[\u0A00-\u0A7F]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Punjabi (Gurmukhi). Reply in Punjabi.';
  }
  if (/[\u0900-\u097F]/.test(latestUserText)) {
    return 'RESPONSE LANGUAGE RULE: The user wrote in Devanagari script (Hindi or Marathi). Reply strictly in the exact same language (Hindi if Hindi, Marathi if Marathi).';
  }
  return 'RESPONSE LANGUAGE RULE: The user wrote in Latin script. If the user wrote in English, reply ONLY in English. Only reply in an Indian language if the user explicitly wrote in Romanized text for that language or asked for it.';
}

export function buildSystemPrompt(
  latestUserText = '',
  { voiceMode = false, farmContext = null } = {}
) {
  const parts = [BASE_SYSTEM_PROMPT, FARMGRID_PLATFORM_CONTEXT];
  const contextSection = formatFarmContextSection(farmContext);
  if (contextSection) {
    parts.push(contextSection);
  }
  if (voiceMode) {
    parts.push(VOICE_MODE_INSTRUCTION);
  }
  if (latestUserText) {
    parts.push(detectLanguageDirective(latestUserText));
  }
  return parts.join('\n\n');
}
