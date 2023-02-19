import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { Role } from '@shared/models/user.model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-users-item-role',
	templateUrl: './users-item-role.component.html',
	styleUrls: ['./users-item-role.component.scss'],
})
export class UsersItemRoleComponent {
	@Input() userRole!: Role;
	@Input() currentLang!: string;
	@Output() showFixedRoleDescription = new EventEmitter();

	constructor(private router: Router, public modalService: NgbModal) {}

	viewProfile(): void {
		if (!this.userRole.fixed) {
			this.modalService.dismissAll();
			this.router.navigateByUrl(`/admin/roles/view/${this.userRole._id}`);
		}
	}
}
