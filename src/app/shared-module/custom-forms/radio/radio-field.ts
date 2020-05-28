import { BaseInputField } from '../base-input-field';


export class RadioField extends BaseInputField<string> {
  controlType = 'radioButton';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
