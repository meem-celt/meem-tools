import { BaseInputField } from '../base-input-field';

export class DiscountCalculatorField extends BaseInputField<string> {
  controlType = 'discountCalculator';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
