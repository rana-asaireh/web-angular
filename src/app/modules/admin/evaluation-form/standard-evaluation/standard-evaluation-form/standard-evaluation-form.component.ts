import { Component, OnInit, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
// import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-standard-evaluation-form',
	templateUrl: './standard-evaluation-form.component.html',
	styleUrls: ['./standard-evaluation-form.component.scss'],
})
export class StandardEvaluationFormComponent implements OnInit, AfterViewInit {
	@Input() categories: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	categoryFormGroups: FormGroup[] = [];
	generalComments: InputBase<string> = new TextArea({
		key: 'general_comments',
		label: '',
		config: {
			rows: 7,
		},
	});

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private ref: ChangeDetectorRef,
	) {}

	ngOnInit(): void {
		this.initializeFormGroup();
	}

	ngAfterViewInit(): void {
		if (this.formValue) {
			this.form.patchValue(this.formValue);
			this.ref.detectChanges();
		}
	}

	initializeFormGroup(): void {
		this.form.addControl('general_comments', this.inputsGeneratorService.generateFormControl(this.generalComments));
		if (this.categories) {
			for (const category of this.categories) {
				const catFormGroup = new FormGroup({});
				this.categoryFormGroups.push(catFormGroup);
				if (this.isPreview) {
					this.form.addControl(category.name, catFormGroup);
				} else {
					this.form.addControl(category._id, catFormGroup);
				}
			}
		}
	}

	submitEvaluationForm(): void {
		this.form.markAllAsTouched();
		// scrollToFirstInvalidControl();
		if (this.form.valid) {
			this.modal.close();
		}
	}
}
