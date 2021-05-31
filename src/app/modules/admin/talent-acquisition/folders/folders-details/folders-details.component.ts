import { Folder, FolderJobseeker } from '@shared/models/folder.model';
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
		this.talentAcquisitionService.getFolderData(this.folderId).subscribe((data: Folder) => {
			this.folderName = data.name || '';
		});
		this.loadFolderJobseekers();
	}

	loadFolderJobseekers(event?: any): void {
		this.talentAcquisitionService.getJobseekersInFolder(this.folderId, { page: event }).subscribe((result: any) => {
			// TODO: filters fix
			if (result.docs?.length) {
				result.docs = result.docs?.map((item: FolderJobseeker) => {
					return {
						...item.job_seeker,
						current_folder: item.folder._id,
					};
				});
			}
			this.folderJobseekers = result;
		});
	}
}
