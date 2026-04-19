import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { circuitDescription, application, voltage, currentRating, frequency, budget, components } = await req.json();

    const prompt = `You are an expert electronics engineer. Generate a comprehensive circuit design description and Bill of Materials (BOM) generator report.

**Circuit Requirements:**
- Description: ${circuitDescription || 'Custom circuit'}
- Application: ${application || 'General purpose'}
- Operating Voltage: ${voltage || '5V DC'}
- Current Rating: ${currentRating || '1A max'}
- Frequency: ${frequency || 'DC / Low frequency'}
- Budget: ${budget || 'Medium ($50-200)'}
- Components Known: ${components || 'None specified'}

Generate a detailed report with the following sections:

## 1. Circuit Overview
- Functional description of the circuit
- Block diagram description (text-based)
- Key design goals and constraints
- Application rationale

## 2. Schematic Description
Describe the circuit topology:
- Input stage
- Processing/control stage
- Output stage
- Power regulation section
List all major sections and their purpose.

## 3. Component Selection & Bill of Materials (BOM)
For each component provide:
- Part number (generic/series)
- Value/specification
- Quantity needed
- Approximate unit cost (USD)
- Selection rationale

Include:
- Active components (ICs, transistors, MOSFETs, etc.)
- Passive components (resistors, capacitors, inductors)
- Connectors and terminals
- Power components
- Optional display/interface components

## 4. Design Considerations
- Power consumption estimate
- Thermal management requirements
- EMC/EMI considerations
- Safety margins

## 5. PCB Layout Recommendations
- Suggested board size
- Layer count estimate
- Ground plane strategy
- Signal integrity tips

## 6. Assembly Notes
- Critical components to handle
- Soldering temperature profiles
- Inspection points

## 7. Cost Summary
Total estimated BOM cost (USD) with cost breakdown by category.

Format with clear tables for BOM items. Be specific with part values, package types, and technical specifications.`;

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: 'You are an expert electronics design engineer.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ result: content });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}