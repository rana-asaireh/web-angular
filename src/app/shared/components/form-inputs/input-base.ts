export class InputBase<T> {
    value: T | undefined;
    key: string;
    label: string;
    validation: {required?: boolean, min?: number, max?: number};
    controlType: string;
    type: string;
    addonLabel: string;
    options: {id: number, key: string, value: string}[];
    config: object;

    constructor(options: {
        value?: T;
        key?: string;
        label?: string;
        validation?: object;
        controlType?: string;
        type?: string;
        addonLabel?: string;
        options?: {id: number, key: string, value: string}[];
        config?: object;
    } = {}) {
        this.value = options.value;
        this.key = options.key || '';
        this.label = options.label || '';
        this.validation = options.validation || {required: false, min: 0, max: 250};
        this.controlType = options.controlType || '';
        this.type = options.type || '';
        this.addonLabel = options.addonLabel || '';
        this.options = options.options || [];
        this.config = options.config || {};
    }
}
