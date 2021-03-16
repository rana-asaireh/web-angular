import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TagsContentComponent } from './tags-content.component';

describe('TagsContentComponent', () => {
	let component: TagsContentComponent;
	let fixture: ComponentFixture<TagsContentComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TagsContentComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TagsContentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
