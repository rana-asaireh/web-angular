import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';

@Component({
	selector: 'hyr-update-nomination-form-modal',
	templateUrl: './update-nomination-form-modal.component.html',
	styleUrls: ['./update-nomination-form-modal.component.scss'],
})
export class UpdateNominationFormModalComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	formGroup: FormGroup = new FormGroup({});
	schemas = this.inputsGeneratorService.nominationInputs();
	isUpdateButtonDisabled = false;

	constructor(private inputsGeneratorService: InputsGeneratorService, public activeModal: NgbActiveModal) {}

	ngOnInit(): void {
		const group = this.schemas.reduce((acc, section) => {
			return [...section.sectionInputs, ...acc];
		}, [] as InputBase[]);

		this.formGroup = this.inputsGeneratorService.generateFormGroup(group);
		this.initFormValues();
	}

	initFormValues(): void {
		this.schemas.forEach(section => {
			section.sectionInputs.forEach((item: InputBase) => {
				item.value = this.nominatedCandidate?.[item.key];
				this.formGroup.controls?.[item.key].patchValue(this.nominatedCandidate?.[item.key]);
				if (item.key === 'email' && this.nominatedCandidate.invited) {
					item.config = { ...item.config, isReadOnly: true };
				}
			});
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.value) {
			this.activeModal.close(this.formGroup.value);
		}
	}

	uploadStarted(): void {
		this.isUpdateButtonDisabled = true;
	}

	fileUpdated(): void {
		this.isUpdateButtonDisabled = false;
	}
}
