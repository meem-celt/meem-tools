export interface MinAppVerRequired {
    ios: string;
    android: string;
}

export interface AuthPasswordValidators {
    min_length: number;
    min_capital_letters_required: number;
    min_digits_required: number;
    max_password_history_limit: number;
}

export interface Client {
    client_id: string;
    client_logo?: any;
    enable_two_factor_authentication: boolean;
    enable_voiro_login: boolean;
    enable_google_sso: boolean;
    enable_onelogin_sso: boolean;
    enable_azure_login: boolean;
    one_login_auth_code_url: string;
    azure_login_url: string;
    mobile_app_enabled: boolean;
    mixpanel: string;
    min_app_ver_required: MinAppVerRequired;
    auth_password_validators: AuthPasswordValidators;
}