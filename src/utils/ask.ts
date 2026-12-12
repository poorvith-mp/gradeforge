/** A modal in the browser top layer also works from inside the setup dialog. */
export function ask(title: string, message: string, action?: string): Promise<boolean> {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'notice';
    dialog.setAttribute('aria-labelledby', 'notice-heading');
    dialog.setAttribute('aria-describedby', 'notice-body');
    const heading = document.createElement('h2');
    heading.id = 'notice-heading';
    heading.textContent = title;
    const body = document.createElement('p');
    body.id = 'notice-body';
    body.textContent = message;
    const actions = document.createElement('div');
    if (action) {
      const cancel = document.createElement('button');
      cancel.textContent = 'Cancel';
      cancel.onclick = () => dialog.close();
      actions.append(cancel);
    }
    const proceed = document.createElement('button');
    proceed.textContent = action || 'Got it';
    proceed.onclick = () => dialog.close('yes');
    actions.append(proceed);
    dialog.append(heading, body, actions);
    document.body.append(dialog);
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === 'yes');
    };
    dialog.showModal();
  });
}
