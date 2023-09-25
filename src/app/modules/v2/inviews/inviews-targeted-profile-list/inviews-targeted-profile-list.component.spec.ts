import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsTargetedProfileListComponent } from './inviews-targeted-profile-list.component';

describe('InviewsTargetedProfileListComponent', () => {
	let component: InviewsTargetedProfileListComponent;
	let fixture: ComponentFixture<InviewsTargetedProfileListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsTargetedProfileListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsTargetedProfileListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
