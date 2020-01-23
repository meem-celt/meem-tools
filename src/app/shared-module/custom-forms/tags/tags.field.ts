import { BaseInputField } from '../base-input-field';


export class TagField extends BaseInputField<string> {
  controlType = 'tag';
  options: {key: string, value: string}[] = [];

  constructor(options: {} = {}) {
    super(options);
    this.options = options['options'] || [];
  }
}
