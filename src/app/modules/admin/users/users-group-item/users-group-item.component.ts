import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';
import { UserGroup } from '@shared/models/user.model';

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
	@Output() openGroupModal = new EventEmitter<UserGroup>();
	@Output() deleteModal = new EventEmitter<UserGroup>();

	profileImage: SafeUrl | undefined = undefined;
	profileImageError = false;

	ngOnInit(): void {
		this.getProfileImage();
	}

	getProfileImage(): void {
		if (this.group.profile_picture) {
			this.profileImage = this.group.profile_picture;
		}
	}

	onEdit(): void {
		this.openGroupModal.emit(this.group);
	}

	onDelete(): void {
		this.deleteModal.emit(this.group);
	}
}
