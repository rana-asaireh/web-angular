import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EditJobPostEvent, JobPost } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { JobPostListService } from '../job-post-list.service';
import { JobApproversModalComponent } from './job-approvers-modal/job-approvers-modal.component';

@Component({
	selector: 'hyr-job-post-item',
	templateUrl: './job-post-item.component.html',
	styleUrls: ['./job-post-item.component.scss'],
})
export class JobPostItemComponent implements OnInit {
	@Input() type = '';
	@Input() received = false;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Input() userOrgStructures: OrgStructure[] = [];
	@Input() websiteSettings: any = null;
	@Output() editJobPostItem: EventEmitter<EditJobPostEvent> = new EventEmitter();
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@Output() jobPostUpdated = new EventEmitter<any>();
	@Output() jobPostSelectionUpdated = new EventEmitter<any>();
	showApproversComponent = true;
	public detailsCollapsed = true;
	constructor(private jobPostListService: JobPostListService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.showOrHideApprovers();
	}

	showOrHideApprovers(): void {
		if (
			!this.jobPost.basic_details.approvers.length ||
			(this.jobPost.basic_details.approvers.length === 1 &&
				!this.jobPost.basic_details.approvers[0].admins.length)
		) {
			// if there are no approvers set, do not show the approvers component
			this.showApproversComponent = false;
		}
	}

	loadJobPost(id: string): void {
		this.jobPostListService.getJobPostById(id).subscribe(data => {
			this.jobPost = data;
			this.showOrHideApprovers();
		});
	}

	selectedUpdated(id: string): void {
		this.jobPostSelectionUpdated.emit(id);
	}

	updateJobPost(id: string): void {
		if (!id) {
			this.jobPostUpdated.emit();
			return;
		}
		this.loadJobPost(id);
	}

	openApproversModal(): void {
		const modalReference = this.modalService.open(JobApproversModalComponent, { centered: true });
		modalReference.componentInstance.jobPost = this.jobPost;
		modalReference.componentInstance.showApproversComponent = true;
	}
}
