import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { User, Role } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FilesService } from '@shared/services/files.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
	selector: 'hyr-users-item',
	templateUrl: './users-item.component.html',
	styleUrls: ['./users-item.component.scss'],
})
export class UserItemComponent implements OnInit {
	@Input() user!: User;
	@Input() canCreate = false;
	@Input() canEdit = false;
	@Input() canDelete = false;
	@Input() currentLang!: string;
	@Output() deleteModal = new EventEmitter<any>();
	@Output() openUserModal = new EventEmitter<any>();
	profile_picture: any = '';

	constructor(
		public modalService: NgbModal,
		public translateService: TranslateService,
		public paginationService: PaginationService,
		private filesService: FilesService,
		private sanitizer: DomSanitizer,
	) {}

	ngOnInit(): void {
		this.getProfileImage();
	}

	showFixedRoleDescription(role: Role): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.header = this.translateService.instant('settings.roles.description');
		modal.componentInstance.body = role.translations?.[this.currentLang]?.description;
		modal.result.then(
			() => {},
			() => {},
		);
	}

	getProfileImage(): void {
		if (this.user.profile_picture) {
			this.filesService.getFile(this.user.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profile_picture = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}
}
