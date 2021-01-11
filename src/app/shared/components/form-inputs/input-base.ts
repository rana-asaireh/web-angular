interface FormInputConfig <T> {
    value?: T;
    key: string;
    label?: string;
    validation?: Record<string,any>;
    controlType?: string;
    type?: string;
    addonLabel?: string;
    options?: {id: number, key: string, value: string}[];
    config?: Record<string,any>;
}

export class InputBase<T = {}> {
    value: FormInputConfig<T> ["value"]
    key: FormInputConfig<T> ["key"]
    label: FormInputConfig<T> ["label"]
    validation: FormInputConfig<T> ["validation"]
    controlType: FormInputConfig<T> ["controlType"]
    type: FormInputConfig<T> ["type"]
    addonLabel: FormInputConfig<T> ["addonLabel"]
    options: FormInputConfig<T> ["options"]
    config: FormInputConfig<T> ["config"]
    constructor(options: FormInputConfig <T> = {key: ''}) {
        this.value = options.value;
        this.key = options.key || '';
        this.label = options.label || '';
        this.validation = options.validation;
        this.controlType = options.controlType || '';
        this.type = options.type || '';
        this.addonLabel = options.addonLabel || '';
        this.options = options.options || [];
        this.config = options.config;
    }
}
