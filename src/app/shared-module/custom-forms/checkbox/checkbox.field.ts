import { BaseInputField } from '../base-input-field';


export class CheckboxField extends BaseInputField<string> {
  controlType = 'checkbox';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
