import { Component, OnInit, Input, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { Category, EvaluationMarkingCriterion } from '@shared/models/evaluation-forms.model';

@Component({
	selector: 'hyr-standard-evaluation-form',
	templateUrl: './standard-evaluation-form.component.html',
	styleUrls: ['./standard-evaluation-form.component.scss'],
})
export class StandardEvaluationFormComponent implements OnInit, AfterViewInit {
	@Input() categories: Category[] = [];
	@Input() form: FormGroup = new FormGroup({});
	@Input() isPreview = true;
	@Input() formValue: any;
	@Input() disableForm = false;
	@Input() totalScore = 0;
	@Input() showTitle = false;
	@Input() markingCriteria: EvaluationMarkingCriterion[] = [];
	categoryFormGroups: FormGroup[] = [];
	generalComments: InputBase<string> = new TextArea({
		key: 'general_comments',
		label: '',
		config: {
			rows: 7,
		},
	});
	evaluationInformation: { categoryId: string; score: number }[] = [];
	scoreFullMark = 5;

	constructor(
		public modal: NgbActiveModal,
		private inputsGeneratorService: InputsGeneratorService,
		private ref: ChangeDetectorRef,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		this.initializeFormGroup();
		this.prepareEvaluationInformation();
	}

	ngAfterViewInit(): void {
		if (this.formValue) {
			this.form.patchValue(this.formValue);
			this.ref.detectChanges();
		}
		if (this.disableForm) {
			this.form.disable();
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
		scrollToFirstInvalidControl();
		if (this.form.valid) {
			const modalReference = this.modalService.open(ModalComponent);
			modalReference.componentInstance.header = this.translateService.instant(
				'talent_acquisition.submit_evaluation_confirmation_header',
			);
			modalReference.componentInstance.body = this.translateService.instant(
				'talent_acquisition.submit_evaluation_confirmation_body',
			);
			modalReference.result.then(
				() => {
					this.modal.close();
				},
				() => {},
			);
		}
	}

	prepareEvaluationInformation(): void {
		this.evaluationInformation = (this.categories as any[]).map(category => {
			return { categoryId: category._id, score: 0 };
		});
	}

	categoryScoreChanged(event: { id: string; score: number }): void {
		const categoryToUpdate = this.evaluationInformation.find(category => category.categoryId === event.id);
		if (categoryToUpdate) {
			categoryToUpdate.score = event.score;
			this.calculateTotalScore();
		}
	}

	calculateTotalScore(): void {
		this.totalScore = 0;
		this.evaluationInformation.forEach(evaluationInformationItem => {
			this.totalScore += evaluationInformationItem.score;
		});
		// the calculated score is out of 100, convert it to out of 5
		this.totalScore = this.totalScore / 20.0;
	}
}
