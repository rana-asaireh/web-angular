import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkInterviewDetailsModalComponent } from './bulk-interview-details-modal.component';

describe('BulkInterviewDetailsModalComponent', () => {
	let component: BulkInterviewDetailsModalComponent;
	let fixture: ComponentFixture<BulkInterviewDetailsModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BulkInterviewDetailsModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(BulkInterviewDetailsModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
