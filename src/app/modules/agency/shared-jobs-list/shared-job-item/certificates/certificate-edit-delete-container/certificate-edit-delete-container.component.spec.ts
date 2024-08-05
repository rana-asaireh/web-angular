import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CertificateEditDeleteContainerComponent } from './certificate-edit-delete-container.component';

describe('CertificateEditDeleteContainerComponent', () => {
	let component: CertificateEditDeleteContainerComponent;
	let fixture: ComponentFixture<CertificateEditDeleteContainerComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CertificateEditDeleteContainerComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CertificateEditDeleteContainerComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
