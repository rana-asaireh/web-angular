import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { Profile } from '@shared/models/profile.model';
import { Tag } from '@shared/models/tag.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-candidate-profile',
	templateUrl: './candidate-profile.component.html',
	styleUrls: ['./candidate-profile.component.scss'],
})
export class CandidateProfileComponent implements OnInit {
	profile!: Profile;
	applicantObject!: any;
	actions = [
		'rate_applicant',
		'add_to_folder',
		'show_applicant_cv',
		'add_tag',
		'profile_video',
		'show_applicant_history',
		'apply_applicant',
		'show_profile',
	];

	constructor(
		private route: ActivatedRoute,
		private candidateSearchService: CandidateSearchService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		const id = this.route.snapshot.params.id;
		if (id) {
			this.loadCandidateData(id);
		}
	}

	generateApplicantObject(profile: Profile): any {
		return {
			_id: profile?._id,
			jobseeker: profile,
		};
	}

	loadCandidateData(id: string): void {
		this.candidateSearchService.profile(id).subscribe(result => {
			this.profile = result;
			this.applicantObject = this.generateApplicantObject(this.profile);
		});
	}

	addTags(event: any): void {
		const tags = this.concatenateTags(event, this.profile);
		this.submitTags(tags, this.profile._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.closeModal();
		});
	}

	concatenateTags($event: any, jobseeker: Profile): Tag[] {
		const tags = $event?.tags?.map((tag: any) => {
			return {
				name: tag.label,
			};
		});

		const oldTags = jobseeker?.tags?.map((tag: Tag) => {
			return {
				name: tag.name,
			};
		});

		const newTags = tags ? [...tags] : [];
		return [...oldTags, ...newTags];
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}
}
