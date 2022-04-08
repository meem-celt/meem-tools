import { InputFieldConfig } from '../../_config/input-field.config';
import { BaseInputField } from '../base-input-field';

export class TextboxEditorField extends BaseInputField<string> {
  controlType = InputFieldConfig.textboxEditor;
  type: string;

  constructor(options: {} = {}) {
    super(options);
    this.type = options['type'] || '';
  }
}
