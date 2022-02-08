import { BaseInputField } from '../base-input-field';

export class PercentageCalculatorField extends BaseInputField<string> {
  controlType = 'percentageCalculator';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
