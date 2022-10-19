// for boxes like buttons, card ... etc.
export type curve =
	| 'rounded'
	| 'rounded-top'
	| 'rounded-right'
	| 'rounded-bottom'
	| 'rounded-left'
	| 'rounded-circle'
	| 'rounded-circle-sm'
	| 'rounded-0';

// for inputs sizing
export type textInputSize = 'form-control-sm' | 'form-control-lg';

// bootstrap select input
export type selectInputSize = 'form-select-sm' | 'form-select-lg';

// ng-select
export type ngSelectInputSize = 'select-input-lg' | 'select-input-sm';

export type inputGroupSize = 'input-group-sm' | 'input-group-lg';

export type datePickerSize = 'datepicker-lg' | 'datepicker-sm';

export type dateType = 'single' | 'range';

//checkboxes and radio (inline) , form inputs inline
export type direction = 'custom-control-inline' | 'form-inline' | 'flex-column' | 'flex-row';
