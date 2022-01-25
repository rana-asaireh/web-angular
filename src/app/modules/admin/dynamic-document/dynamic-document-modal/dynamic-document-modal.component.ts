import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicant } from '@shared/models/applicant';
import { DynamicDocument } from '@shared/models/dynamic-document.model';
import { CheckListItem } from '@shared/models/stages.model';
import { generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { DynamicDocumentService } from 'src/app/modules/admin/dynamic-document/dynamic-document.service';

@Component({
	selector: 'hyr-dynamic-document-modal',
	templateUrl: './dynamic-document-modal.component.html',
	styleUrls: ['./dynamic-document-modal.component.scss'],
})
export class DynamicDocumentModalComponent implements OnInit {
	@Input() checkListItem?: CheckListItem;
	@Input() application!: Applicant;
	dynamicDocument?: DynamicDocument;
	constructor(public activeModal: NgbActiveModal, private dynamicDocumentService: DynamicDocumentService) {}

	ngOnInit(): void {
		if (this.checkListItem) {
			this.dynamicDocumentService
				.getById(this.checkListItem.input_definition?.dynamic_document || '')
				.subscribe(data => {
					this.dynamicDocument = data;
					this.replaceVariables();
				});
		}
	}

	replaceVariables(): void {
		if (this.dynamicDocument) {
			let documentContent = this.dynamicDocument.content;
			const variablesToReplace = [
				{ name: '${Job_Title}', value: this.application?.job_post?.basic_details?.title || '' },
				{ name: '${Applicant_Name}', value: this.application?.jobseeker?.full_name },
				{ name: '${Date}', value: yearMonthDay(generateDateObject(new Date())) },
				{ name: '${Candidate_Nationality}', value: this.application?.jobseeker?.nationality?.job_seeker },
				{ name: '${Candidate_ID_Number}', value: this.application?.jobseeker?.national_id || '' },
				{
					name: '${Candidate_Address}',
					value: `${this.application?.jobseeker?.current_city_of_residence?.job_seeker}, ${this.application?.jobseeker?.current_country_of_residence?.job_seeker}`,
				},
				{ name: '${Candidate_Phone_Number}', value: this.application?.jobseeker?.mobile_number },
				{ name: '${The_City_Of_Work}', value: this.application?.job_post?.extra_details?.job_city?.job_post },
				{ name: '${Candidate_Email}', value: this.application?.jobseeker?.email },
				{ name: '${Candidate_Gender}', value: this.application?.jobseeker?.gender?.job_seeker },
				{
					name: '${Candidate_Country_Of_Residence}',
					value: this.application?.jobseeker?.current_country_of_residence?.job_seeker,
				},
				{
					name: '${Candidate_City_Of_Residence}',
					value: this.application?.jobseeker?.current_city_of_residence?.job_seeker,
				},
				{
					name: '${Candidate_Date_Of_Birth}',
					value: yearMonthDay(generateDateObject(this.application?.jobseeker?.date_of_birth)),
				},
				{ name: '${Candidate_Marital_Status}', value: this.application?.jobseeker?.marital_status?.job_seeker },
			];

			variablesToReplace.forEach(variable => {
				documentContent = documentContent.replace(variable.name, variable.value);
			});
			this.dynamicDocument.content = documentContent;
		}
	}
}
