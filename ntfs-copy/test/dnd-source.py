"""A window whose whole area drags one file, like a desktop icon. Used by gui.e2e.js."""
import sys
import gi
gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
from gi.repository import Gdk, Gio, Gtk

w = Gtk.Window(type=Gtk.WindowType.POPUP)
w.move(0, 0)
w.set_default_size(60, 60)
box = Gtk.EventBox()
box.drag_source_set(Gdk.ModifierType.BUTTON1_MASK, [], Gdk.DragAction.COPY)
box.drag_source_add_uri_targets()
uri = Gio.File.new_for_path(sys.argv[1]).get_uri()
box.connect("drag-data-get", lambda _w, _c, data, _i, _t: data.set_uris([uri]))
w.add(box)
w.show_all()
Gtk.main()
