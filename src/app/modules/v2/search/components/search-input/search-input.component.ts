import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-search-input',
	templateUrl: './search-input.component.html',
	styleUrls: ['./search-input.component.scss'],
})
export class SearchInputComponent implements OnInit {
	@Input() inputSchema: InputBase;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Output() resetSearch = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();

	constructor(private route: ActivatedRoute) {
		this.inputSchema = {
			value: '',
			controlType: '',
			key: '',
			label: '',
			placeholder: '',
			validation: {},
			type: '',
			options: [],
			config: {},
		};
	}

	ngOnInit(): void {
		// for get form url to search input field >> TODO: in Progress
		this.route.snapshot.queryParams?.term
			? (this.inputSchema.value = this.route.snapshot.queryParams?.term)
			: (this.inputSchema.value = undefined);
		console.log(this.inputSchema);
	}
}
