import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipsTagsListModalComponent } from './chips-tags-list-modal.component';

describe('ChipsTagsListModalComponent', () => {
	let component: ChipsTagsListModalComponent;
	let fixture: ComponentFixture<ChipsTagsListModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ChipsTagsListModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ChipsTagsListModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
