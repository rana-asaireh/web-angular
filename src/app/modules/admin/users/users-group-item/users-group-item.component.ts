import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { SafeUrl, DomSanitizer } from '@angular/platform-browser';
import { UserGroup } from '@shared/models/user.model';
import { FilesService } from '@shared/services/files.service';

@Component({
	selector: 'hyr-users-group-item',
	templateUrl: './users-group-item.component.html',
	styleUrls: ['./users-group-item.component.scss'],
})
export class UsersGroupItemComponent implements OnInit {
	@Input() group!: UserGroup;
	@Input() canEdit = true; // don't forget to change it
	@Input() canDelete = true; // don't forget to change it
	@Input() isGrantedUsersListType = false;
	@Input() currentLang!: string;
	@Output() openGroupModal = new EventEmitter<UserGroup>();
	@Output() deleteModal = new EventEmitter<UserGroup>();

	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;

	constructor(private filesService: FilesService, private sanitizer: DomSanitizer) {}

	ngOnInit(): void {
		this.getProfileImage();
	}

	getProfileImage(): void {
		if (this.group.profile_picture) {
			this.filesService.getFile(this.group.profile_picture).subscribe(res => {
				const objectURL = URL.createObjectURL(res);
				this.profileImage = this.sanitizer.bypassSecurityTrustUrl(objectURL);
			});
		}
	}

	onEdit(): void {
		this.openGroupModal.emit(this.group);
	}

	onDelete(): void {
		this.deleteModal.emit(this.group);
	}
}
