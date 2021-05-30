import { JobSeeker } from '@shared/models/applicant';
import { Folder } from './../../../../../shared/models/folder.model';
import { ActivatedRoute } from '@angular/router';
import { TalentAcquisitionService } from './../../services/talent-acquisition.service';
import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'hyr-folders-details',
	templateUrl: './folders-details.component.html',
	styleUrls: ['./folders-details.component.scss'],
})
export class FoldersDetailsComponent implements OnInit {
	folderJobseekers!: any;
	folderName = '';
	folderId = '';
	page = 1;
	constructor(private talentAcquisitionService: TalentAcquisitionService, private route: ActivatedRoute) {}

	ngOnInit(): void {
		this.folderId = this.route.snapshot.paramMap.get('id') || '';
		this.talentAcquisitionService.getFolderData(this.folderId).subscribe((data: any) => {
			this.folderName = data.name || '';
		});
		this.loadFolderJobseekers();
	}

	loadFolderJobseekers(event?: any): void {
		this.talentAcquisitionService.getJobseekersInFolder(this.folderId, { page: event }).subscribe((result: any) => {
			// TODO: filters fix
			result.docs = result.docs?.map((item: { folder: Folder; job_seeker: JobSeeker }) => {
				return {
					...item.job_seeker,
					current_folder: item.folder._id,
				};
			});
			this.folderJobseekers = result;
		});
	}
}
