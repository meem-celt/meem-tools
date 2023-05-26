import { Injectable } from '@angular/core';
import { differenceInDays, format } from 'date-fns/esm';

@Injectable({
  providedIn: 'root'
})
export class FlipkartService {

  constructor() { }

  setQuantityandValueForFlipkart(form, selectedRateCard) {
    let val = { rate: parseFloat(form.get('rate').value), originalRate: parseFloat(form.get('originalRate').value), original_value: parseFloat(form.get('original_value').value)};
    const numberofDays = differenceInDays(new Date(form.get('lineItemDateRange')?.value?.[1]), new Date(form.get('lineItemDateRange')?.value?.[0])) + 1 || 1
    const unitCostDivider = selectedRateCard?.['revenueTypeDict']?.unitCostDivider || 1;

    const percentageRevenueTypes = ['CPT', 'CPTS', 'CPD', 'SOV%'];
    const quantityEquationMap = {
      "CPM": (val['original_value'] / val['originalRate']) * unitCostDivider,
      "CPC": val['original_value'] / val['originalRate'],
      "vCPM": (val['original_value'] / val['originalRate'])  * unitCostDivider,
      "CPT": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "CPTS": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "CPD": 100,
      "SOV%": (val['original_value'] * 100) / (val['originalRate'] * numberofDays),
      "defaultEquation": (val['original_value'] / val['originalRate']) * unitCostDivider
    };

    const quantity = Math.floor(quantityEquationMap[selectedRateCard?.['revenueTypeDict']?.name] || quantityEquationMap['defaultEquation']);
    form.get('quantity').setValue(quantity)
    
    if (percentageRevenueTypes.includes(selectedRateCard?.['revenueTypeDict']?.name)) {
      const netBudget = val['original_value'] - (val['original_value'] * ((val['originalRate'] - val['rate']) / val['originalRate']));
      form.get('value').setValue(netBudget);
    } else {
      form.get('value').setValue((val['rate'] * (quantityEquationMap[selectedRateCard?.['revenueTypeDict']?.name] || quantityEquationMap['defaultEquation'])) / unitCostDivider);
    }

    form.get('quantity').markAsDirty();
    form.get('value').markAsDirty();
  }

  isRateCardTreeDisabled(externalData: any): boolean {
    let rateCardTreeDisabled = false;
    if(externalData?.ticket_status == "Completed" || externalData?.disable_fields_on_successful_neo_push) {
      rateCardTreeDisabled = true;
    }
    return rateCardTreeDisabled
  }

  setLineItemName(form: any, externalData: any, changedValue?: any) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    let processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));

    const category = form.get('category')?.value?.short_form || externalData?.category?.short_form;
    const brand =  form.get('brand')?.value?.name || externalData?.brand?.name;
    const startDate = changedValue?.[0] || (data?.startDate? new Date(data.startDate): null);
    const endDate = changedValue?.[1] || (data?.endDate? new Date(data.endDate): null);

    let lineItemName = (category? category + '_': '') + (brand? brand + '_': '') + (startDate? format(startDate, 'MMMd') + '_': '') + (endDate? format(endDate, 'MMMd') : '');
    lineItemName = lineItemName.endsWith('_') ? lineItemName.slice(0, -1) : lineItemName;
    form.get('name')?.setValue(lineItemName);
    sessionStorage.setItem("wizard", JSON.stringify(Object.assign(data ?? {}, {'name': lineItemName})));
    sessionStorage.setItem("wizardProcessed", JSON.stringify(Object.assign(processedData ?? {}, {'name': lineItemName})));
  }
}
