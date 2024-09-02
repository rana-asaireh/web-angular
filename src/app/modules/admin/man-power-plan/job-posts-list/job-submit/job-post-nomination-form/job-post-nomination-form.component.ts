import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { JobsV2Service } from '@v2/jobs-v2/jobs-v2.service';

@Component({
	selector: 'hyr-job-post-nomination-form',
	templateUrl: './job-post-nomination-form.component.html',
	styleUrls: ['./job-post-nomination-form.component.scss'],
})
export class JobPostNominationFormComponent implements OnInit, OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() formInitialValue: any;
	@Input() cvsUploaded: boolean[] = [];
	@Input() emailsUnique!: boolean[];
	@Input() disabled = false;
	@Input() jobPostId = '';
	@Input() isCopy = false;
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	nominatedCandidatesFormArray: FormArray = new FormArray([]);

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		public modalService: NgbModal,
		private translateService: TranslateService,
		private jobsV2Service: JobsV2Service,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('nominated_candidates', this.nominatedCandidatesFormArray);
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (this.isCopy && this.formInitialValue) {
			this.formInitialValue.nominated_candidates = [];
		}
		if (changes.formInitialValue && this.formInitialValue && this.formInitialValue?.nominated_candidates?.length) {
			this.nominatedCandidatesFormArray.clear();
			this.formInitialValue.nominated_candidates.forEach((nominatedCandidateFormValue: any) => {
				this.addNewNominateCandidateForm(nominatedCandidateFormValue);
			});
		}
	}

	addNewNominateCandidateForm(formValue?: any): void {
		const group = this.jobsV2Service.nominationInputs().reduce((acc, section) => {
			return [...section.sectionInputs, ...acc];
		}, [] as InputBase[]);

		const formGroup = this.inputGeneratorService.generateFormGroup(group);
		if (formValue) {
			formGroup.patchValue(formValue);
		}
		this.cvsUploaded.push(!!formValue);
		// no duplicate emails at the beginning, push true
		this.emailsUnique.push(true);
		this.nominatedCandidatesFormArray.push(formGroup);
	}

	removeNominatedCandidateForm(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant('man_power_plan.remove_nominee_confirmation');
		modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		modal.result
			.then(
				() => {
					this.nominatedCandidatesFormArray.removeAt(index);
					this.cvsUploaded.splice(index, 1);
					this.emailsUnique.splice(index, 1);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	fileUploaded(formIndex: number): void {
		this.cvsUploaded[formIndex] = true;
	}

	fileRemoved(formIndex: number): void {
		this.cvsUploaded[formIndex] = false;
	}

	emailUpdated(event: boolean, index: number): void {
		// event indicates whether the value of the email input at this index in the nominatedCandidatesFormArray is duplicate or not
		this.emailsUnique[index] = event;
	}
}
