import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-standard-evaluation-form',
	templateUrl: './standard-evaluation-form.component.html',
	styleUrls: ['./standard-evaluation-form.component.scss'],
})
export class StandardEvaluationFormComponent implements OnInit, OnChanges {
	@Input() categories: any;
	form: FormGroup = new FormGroup({});

	constructor(public modal: NgbActiveModal) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.categories && this.categories) {
			for (let i = 0; i < this.categories.length; i++) {
				const catFormGroup = new FormGroup({});
				this.form.addControl(this.categories[i].name, catFormGroup);
			}
		}
	}

	ngOnInit(): void {}

	addtoForm(event: any, catName: any): void {
		let catFormGroup: FormGroup = this.form.get(catName) as FormGroup;
		catFormGroup.addControl(event.name, event.form);
	}
}
