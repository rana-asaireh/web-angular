import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsTargetedProfileComponent } from './inviews-targeted-profile.component';

describe('InviewsTargetedProfileComponent', () => {
	let component: InviewsTargetedProfileComponent;
	let fixture: ComponentFixture<InviewsTargetedProfileComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsTargetedProfileComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsTargetedProfileComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
