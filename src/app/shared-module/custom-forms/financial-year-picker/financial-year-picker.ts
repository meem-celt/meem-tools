import { BaseInputField } from '../base-input-field';

export class FinancialYearPickerField extends BaseInputField<string> {
  controlType = 'financialYearPicker';
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
