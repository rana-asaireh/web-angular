import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RolesChipsTagsListModalComponent } from './roles-chips-tags-list-modal.component';

describe('RolesChipsTagsListModalComponent', () => {
	let component: RolesChipsTagsListModalComponent;
	let fixture: ComponentFixture<RolesChipsTagsListModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RolesChipsTagsListModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RolesChipsTagsListModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
