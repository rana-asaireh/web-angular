import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareToAgencyModalComponent } from './share-to-agency-modal.component';

describe('ShareToAgencyModalComponent', () => {
	let component: ShareToAgencyModalComponent;
	let fixture: ComponentFixture<ShareToAgencyModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ShareToAgencyModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ShareToAgencyModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
