import { CONTROLLER_TYPES } from '@shared/constants';
import { InputBase } from '../../input-base';

export class FileUpload extends InputBase<string> {
	controlType = CONTROLLER_TYPES.FILE_UPLOAD;
}
