import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Applicant } from '@shared/models/applicant';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { Tag } from '@shared/models/tag.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-applicant-card',
	templateUrl: './applicant-card.component.html',
	styleUrls: ['./applicant-card.component.scss'],
})
export class ApplicantCardComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private talentAcquisitionService: TalentAcquisitionService,
		private translateService: TranslateService,
		public modalService: NgbModal,
	) {}

	@Input() applicantData!: Applicant;
	@Input() defaultCurrency = '';
	@Input() formGroup: FormGroup = new FormGroup({});
	@ViewChild('addTagModal') addTagModal: any;
	selectApplicant = new Checkbox({
		key: 'selectApplicant',
		label: 'talent_acquisition.select',
		value: false,
		config: {
			hideTopLabel: true,
			classes: 'text-headings fs-14',
		},
	});

	ngOnInit(): void {
		this.formGroup.addControl('selectApplicant', this.inputsGenerator.generateFormControl(this.selectApplicant));
		this.formatTags(this.applicantData.jobseeker.tags);
	}

	formatTags(tagsToFormat: Tag[]): void {
		this.applicantData.jobseeker.tags = tagsToFormat.map((tag: Tag) => {
			return {
				...tag,
				can_remove: tag.created_by_employer,
			};
		});
	}

	confirmRemoveTag($event: Tag): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			`talent_acquisition.are_you_sure_want_to_remove_this_tag`,
		);

		modal.result
			.then(() => {
				if ($event.index) {
					this.applicantData.jobseeker.tags.splice($event.index, 1);
					this.submitTags(this.applicantData.jobseeker.tags);
				}
			})
			.catch(() => {})
			.finally();
	}

	showAddTagsModal(): void {
		this.modalService.open(this.addTagModal, { centered: true }).result.then(
			() => {},
			() => {},
		);
	}

	concatenateTags($event: any): void {
		const tags = $event?.tags.map((tag: any) => {
			return {
				name: tag.label,
			};
		});

		const oldTags = this.applicantData.jobseeker?.tags?.map((tag: Tag) => {
			return {
				name: tag.name,
			};
		});
		this.submitTags([...oldTags, ...tags]);
	}

	submitTags(tags: any): void {
		this.talentAcquisitionService.submitTags(this.applicantData._id, tags).subscribe((data: any) => {
			this.formatTags(data.tags);
			this.closeModal();
		});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
