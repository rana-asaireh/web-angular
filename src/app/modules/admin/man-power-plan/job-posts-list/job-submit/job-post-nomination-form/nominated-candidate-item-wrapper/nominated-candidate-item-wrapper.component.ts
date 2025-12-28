import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-nominated-candidate-item-wrapper',
	templateUrl: './nominated-candidate-item-wrapper.component.html',
	styleUrls: ['./nominated-candidate-item-wrapper.component.scss'],
})
export class NominatedCandidateItemWrapperComponent implements OnInit {
	@Input() nominatedCandidateFormGroup: FormGroup = new FormGroup({});
	@Input() form: FormGroup = new FormGroup({});
	@Input() formInitialValue: any;
	@Input() jobPostId = '';
	@Input() schemas: InputBase<string>[] = [];
	@Input() disabled = false;
	@Output() fileUploaded = new EventEmitter<any>();
	@Output() fileRemoved = new EventEmitter<any>();
	@Output() emailUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateRemoved = new EventEmitter();
	showCandidateCard = true;
	isEmailUnique = true;

	ngOnInit(): void {
		this.showCandidateCard = this.candidateExists(this.nominatedCandidateFormGroup);
	}

	candidateExists(nominatedCandidateFormGroup: FormGroup): boolean {
		if (!this.formInitialValue || !nominatedCandidateFormGroup.value.email) {
			return false;
		}
		return (this.formInitialValue.nominated_candidates as any[]).find(
			nominatedCandidate => nominatedCandidate.email === nominatedCandidateFormGroup.value.email,
		);
	}

	textBoxUpdated(event: any, schemaKey: string): void {
		if (schemaKey === 'email') {
			this.isEmailUnique =
				(this.form.value.nominated_candidates as any[]).filter(
					candidateValue => candidateValue.email === event.control.value,
				).length === 1;
			this.emailUpdated.emit(this.isEmailUnique);
		}
	}
}
