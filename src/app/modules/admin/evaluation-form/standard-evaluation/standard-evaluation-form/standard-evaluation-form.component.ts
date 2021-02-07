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
			for (const category of this.categories) {
				const catFormGroup = new FormGroup({});
				this.form.addControl(category.name, catFormGroup);
			}
		}
	}

	ngOnInit(): void {
		if (this.categories) {
			for (const category of this.categories) {
				const catFormGroup = new FormGroup({});
				this.form.addControl(category.name, catFormGroup);
			}
		}
	}

	getCatFormGroup(catName: string): FormGroup {
		return this.form.get(catName) as FormGroup;
	}

	addToForm(event: any, catName: string): void {
		const catFormGroup: FormGroup = this.getCatFormGroup(catName);
		if (catFormGroup != null) {
			catFormGroup.addControl(event.name, event.form);
		}
	}
}
