import { Component, OnInit, Input } from '@angular/core';
// import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
// import { Radio } from 'src/app/shared/components/form-inputs/components/radio/radio';

@Component({
	selector: 'hyr-standard-evaluation-form-criteria',
	templateUrl: './standard-evaluation-form-criteria.component.html',
	styleUrls: ['./standard-evaluation-form-criteria.component.scss'],
})
export class StandardEvaluationFormCriteriaComponent implements OnInit {
	@Input() criteria: any;

	// radio1: InputBase<string> = new Radio({
	//     key: 'radio1',
	//     label: '',
	//     validation: {  },
	//     config: {
	//         classes: 'big-square-radio form-check-inline',
	//     },
	// });

	// radio2: InputBase<string> = new Radio({
	//     key: 'radio2',
	//     label: '',
	//     validation: {  },
	//     config: {
	//         classes: 'big-square-radio form-check-inline',
	//     },
	// });

	// radio3: InputBase<string> = new Radio({
	//     key: 'radio3',
	//     label: '',
	//     validation: {  },
	//     config: {
	//         classes: 'big-square-radio form-check-inline',
	//     },
	// });

	// radio4: InputBase<string> = new Radio({
	//     key: 'radio4',
	//     label: '',
	//     validation: {  },
	//     config: {
	//         classes: 'big-square-radio form-check-inline',
	//     },
	// });

	// radio5: InputBase<string> = new Radio({
	//     key: 'radio5',
	//     label: '',
	//     validation: {  },
	//     config: {
	//         classes: 'big-square-radio form-check-inline',
	//     },
	// });
	constructor() {}

	ngOnInit(): void {}
}
