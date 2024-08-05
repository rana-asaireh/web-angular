import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgProfileInfoComponent } from './org-profile-info.component';

describe('OrgProfileInfoComponent', () => {
	let component: OrgProfileInfoComponent;
	let fixture: ComponentFixture<OrgProfileInfoComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OrgProfileInfoComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OrgProfileInfoComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
