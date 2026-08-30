export interface ExtractedField {
  value: any;
  confidence: number;
  source_text?: string | null;
  bbox?: number[] | null;
  validation?: 'passed' | 'failed' | 'skipped';
  message?: string;
}

export interface ExtractedData {
  mrp?: ExtractedField;
  net_quantity?: ExtractedField;
  rate_per_gram?: ExtractedField;
  manufacturing_or_packing_date?: ExtractedField;
  expiry_or_best_before?: ExtractedField;
  [key: string]: any;
}

export function validateCrossFields(data: ExtractedData) {
  // 1. Rate Math Validation: MRP / Net Weight
  if (data.mrp?.value && data.net_quantity?.value && data.rate_per_gram?.value) {
    const mrp = parseFloat(data.mrp.value.toString().replace(/[^0-9.]/g, ''));
    const qtyMatch = data.net_quantity.value.toString().match(/(\d+(?:\.\d+)?)\s*([A-Za-z]+)/);
    const rateMatch = data.rate_per_gram.value.toString().match(/(\d+(?:\.\d+)?)/);
    
    if (mrp && qtyMatch && rateMatch) {
      const qty = parseFloat(qtyMatch[1]);
      const unit = qtyMatch[2].toLowerCase();
      const statedRate = parseFloat(rateMatch[1]);
      
      // Normalize to grams if kg
      let qtyInGrams = qty;
      if (unit === 'kg' || unit === 'l') qtyInGrams = qty * 1000;
      
      const calcRate = mrp / qtyInGrams;
      
      // Check within 2% tolerance
      const diff = Math.abs(calcRate - statedRate) / statedRate;
      if (diff <= 0.02) {
        data.mrp.validation = 'passed';
        data.net_quantity.validation = 'passed';
        data.rate_per_gram.validation = 'passed';
      } else {
        data.rate_per_gram.validation = 'failed';
        data.rate_per_gram.message = `Conflict: Computed rate is ${calcRate.toFixed(2)}/g`;
      }
    }
  }

  // 2. Date normalizations & logic
  const parseDateStr = (str: string) => {
    // Basic implementation for MMM YYYY -> YYYY-MM
    const months = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
    const match = str.toLowerCase().match(/([a-z]{3})\s+(\d{4})/);
    if (match && months[match[1] as keyof typeof months]) {
      return `${match[2]}-${months[match[1] as keyof typeof months]}`;
    }
    return str; // keep original if it doesn't match
  };

  if (data.manufacturing_or_packing_date?.value) {
    data.manufacturing_or_packing_date.value = parseDateStr(data.manufacturing_or_packing_date.value);
  }
  
  if (data.expiry_or_best_before?.value) {
    data.expiry_or_best_before.value = parseDateStr(data.expiry_or_best_before.value);
  }

  return data;
}
