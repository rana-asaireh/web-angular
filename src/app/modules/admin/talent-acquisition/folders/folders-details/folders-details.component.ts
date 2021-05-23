import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from './../../services/talent-acquisition.service';
import { Component, OnInit } from '@angular/core';
import { getPaginationInitials } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { Filters } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { Subject } from 'rxjs';

@Component({
	selector: 'hyr-folders-details',
	templateUrl: './folders-details.component.html',
	styleUrls: ['./folders-details.component.scss'],
})
export class FoldersDetailsComponent implements OnInit {
	candidates!: JobSeekers;
	currency = '';
	pagination: Pagination = getPaginationInitials();
	searchQuery = '';
	term = '';
	filterFormGroupValue = '';
	folderJobseekers!: any;
	loadCandidateSubject = new Subject<any>();
	filters: Filters | null = null;

	constructor(private talentAcquisitionService: TalentAcquisitionService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		const id = this.route.snapshot.paramMap.get('id') || '';
		this.talentAcquisitionService.getJobseekersInFolder(id, {}).subscribe((result: any) => {
			this.folderJobseekers = result;
			console.log(result);
		});
	}
}
