import { Component, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FilesService } from '@shared/services/files.service';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { LANGUAGE } from '@shared/constants/website-settings';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-general-information-cv-powered-ai',
	templateUrl: './general-information-cv-powered-ai.component.html',
	styleUrls: ['./general-information-cv-powered-ai.component.scss'],
})
export class GeneralInformationCvPoweredAiComponent implements OnInit {
	downloadStatus = false;

	constructor(
		public modal: NgbActiveModal,
		private filesService: FilesService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {}

	downloadCVEnglish() {
		this.downloadCV(LANGUAGE.EN);
		setTimeout(() => {
			this.modal.close();
		}, 5000);
	}
	downloadCVArabic() {
		this.downloadCV(LANGUAGE.AR);
		setTimeout(() => {
			this.modal.close();
		}, 5000);
	}

	downloadCV(language: string): void {
		this.filesService
			.downloadFile(this.currentUserService.getUserData().user._id, { lang: language })
			.subscribe((fileData: { file_key: string }) => {
				console.log(fileData);
				downloadFile(apiPaths.files.getFile.replace('{file_key}', fileData.file_key), fileData.file_key);
			});
	}
}
