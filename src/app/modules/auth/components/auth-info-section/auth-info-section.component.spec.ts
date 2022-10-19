import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthInfoSectionComponent } from './auth-info-section.component';

describe('AuthInfoSectionComponent', () => {
	let component: AuthInfoSectionComponent;
	let fixture: ComponentFixture<AuthInfoSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AuthInfoSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AuthInfoSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
