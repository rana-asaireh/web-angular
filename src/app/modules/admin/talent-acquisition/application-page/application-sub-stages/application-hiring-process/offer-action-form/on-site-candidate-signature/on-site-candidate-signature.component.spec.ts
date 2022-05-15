import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnSiteCandidateSignatureComponent } from './on-site-candidate-signature.component';

describe('OnSiteCandidateSignatureComponent', () => {
	let component: OnSiteCandidateSignatureComponent;
	let fixture: ComponentFixture<OnSiteCandidateSignatureComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [OnSiteCandidateSignatureComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(OnSiteCandidateSignatureComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
