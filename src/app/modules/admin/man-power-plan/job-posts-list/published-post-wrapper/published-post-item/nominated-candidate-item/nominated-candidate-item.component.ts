import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-nominated-candidate-item',
	templateUrl: './nominated-candidate-item.component.html',
	styleUrls: ['./nominated-candidate-item.component.scss'],
})
export class NominatedCandidateItemComponent implements OnInit {
	@Input() nominatedCandidate!: NominatedCandidate;
	@Input() formInitialValue: any;
	@Input() nominatedCandidateFormGroup: FormGroup | undefined;
	@Input() jobPostId = '';
	@Input() showDeleteButton = false;
	@Input() showInviteAndApplyButtons = true;
	@Input() websiteSettings!: WebsiteSettings;
	@Output() nominatedCandidateUpdated = new EventEmitter<any>();
	@Output() nominatedCandidateInvited = new EventEmitter<any>();
	@Output() nominatedCandidateRemoved = new EventEmitter<any>();

	ngOnInit(): void {
		console.log(this.nominatedCandidate);
		if (this.formInitialValue && this.nominatedCandidateFormGroup) {
			const candidate = this.prepareCandidateInformation(this.nominatedCandidateFormGroup, this.formInitialValue);
			if (candidate) {
				this.nominatedCandidate = candidate;
			}
		}
		this.formatNominationCandidate();
	}

	// to reload nominee data if is a candidate in the system
	formatNominationCandidate(): void {
		if (this.nominatedCandidate?.jobseeker) {
			this.nominatedCandidate = {
				...this.nominatedCandidate,
				first_name: this.nominatedCandidate?.jobseeker?.first_name,
				last_name: this.nominatedCandidate?.jobseeker?.last_name,
				email: this.nominatedCandidate?.jobseeker?.email,
				cv:
					this.nominatedCandidate?.jobseeker?.cvs?.[this.nominatedCandidate?.jobseeker?.cvs?.length - 1]
						?.file ||
					this.nominatedCandidate?.cv ||
					'',
			};
		}
	}

	prepareCandidateInformation(nominatedCandidateFormGroup: FormGroup, formInitialValue: any): any {
		const candidate = (formInitialValue.nominated_candidates as any[]).find(
			nominatedCandidate => nominatedCandidate.email === nominatedCandidateFormGroup.value.email,
		);
		if (candidate) {
			return {
				_id: candidate._id,
				first_name: candidate.first_name,
				last_name: candidate.last_name,
				email: candidate.email,
				phone_number: candidate.phone_number,
				cv: candidate?.cv,
				applied: candidate?.applied,
				invited: candidate?.invited,
				jobseeker: candidate?.jobseeker,
			};
		}
		return null;
	}
}
