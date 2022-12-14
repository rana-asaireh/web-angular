import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NominatedCandidate } from '@shared/models/nominated-candidate.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { nominatedCandidateItemActionsComponent } from './nominated-candidate-item-actions/nominated-candidate-item-actions.component';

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
	@Input() showActions = true;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() isLast!: boolean;

	@Output() nominatedCandidateUpdate: EventEmitter<any> = new EventEmitter<any>();

	constructor(private modalService: NgbModal) {}

	ngOnInit(): void {
		if (this.formInitialValue && this.nominatedCandidateFormGroup) {
			const candidate = this.prepareCandidateInformation(this.nominatedCandidateFormGroup, this.formInitialValue);
			if (candidate) {
				this.nominatedCandidate = candidate;
			}
		}
	}

	prepareCandidateInformation(nominatedCandidateFormGroup: FormGroup, formInitialValue: any): any {
		const candidate = (formInitialValue.nominated_candidates as any[]).find(
			nominatedCandidate => nominatedCandidate.email === nominatedCandidateFormGroup.value.email,
		);
		if (candidate) {
			return {
				first_name: candidate.first_name,
				last_name: candidate.last_name,
				email: candidate.email,
				phone_number: candidate.phone_number,
				cv: candidate.cv,
			};
		}
		return null;
	}

	openModal(): void {
		const modal = this.modalService.open(nominatedCandidateItemActionsComponent, { size: 'sm' });
		modal.componentInstance.nominatedCandidate = this.nominatedCandidate;
		modal.componentInstance.jobPostId = this.jobPostId;
		modal.componentInstance.websiteSettings = this.websiteSettings;
		modal.componentInstance.nominatedCandidateUpdate.subscribe(() => {
			this.nominatedCandidateUpdate.emit();
		});
	}
}
