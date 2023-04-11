import { BaseInputField } from "../base-input.field";
import { InputFieldConfig } from "../../../_config/input-field.config";

export class NgxOtpField extends BaseInputField<string> {
    controlType = InputFieldConfig.otp;
    type: string;

    constructor(options: {} = {}) {
        super(options);
        this.type = options['type'] || '';
    }
  }