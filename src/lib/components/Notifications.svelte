<script lang="ts">
  import { act } from '#lib/client.ts';
  import { refreshAll } from '$app/navigation';
  let { notifications } = $props();
  let message = $state('');
  async function read(id?: string) {
    try {
      await act('notification_read', id ? { id } : { all: true });
      await refreshAll();
    } catch (error) {
      message = (error as Error).message;
    }
  }
</script>

<section class="panel" id="notifications">
  <div class="section-heading">
    <h2>Your updates</h2>
    <button class="text-link" onclick={() => read()}>Mark all as read</button>
  </div>
  <ul class="notification-list">
    {#each notifications as notification (notification.id)}<li class:unread={!notification.read_at}>
        <a
          href={notification.link ??
            (notification.order_id ? '/orders/' + notification.order_id : '/profile')}
        >
          <strong>{notification.message}</strong><small>
            {new Date(notification.created_at).toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
            })}
          </small>
        </a>{#if !notification.read_at}<button
            class="text-link"
            aria-label={`Mark update as read: ${notification.message}`}
            onclick={() => read(notification.id)}
          >
            Mark read
          </button>{/if}
      </li>{:else}<li>
        <p>No updates yet. Order and opted-in reminder activity will appear here.</p>
      </li>{/each}
  </ul>
  {#if message}<p class="error" role="alert">{message}</p>{/if}
</section>
